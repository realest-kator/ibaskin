import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getCloudinary } from "@/lib/cloudinary";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_EBOOK_BYTES = 50 * 1024 * 1024; // 50 MB

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_EBOOK_TYPES = new Set([
  "application/pdf",
  "application/epub+zip",
]);

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (
    !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json(
      { error: "Cloudinary credentials are not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "image");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const isEbook = kind === "ebook";
    const maxBytes = isEbook ? MAX_EBOOK_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds ${isEbook ? "50 MB" : "10 MB"} limit.` },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (isEbook) {
      if (
        !ALLOWED_EBOOK_TYPES.has(file.type) &&
        ext !== "pdf" &&
        ext !== "epub"
      ) {
        return NextResponse.json(
          { error: "Only PDF or EPUB files are allowed for eBooks." },
          { status: 400 }
        );
      }
    } else if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, or GIF images are allowed." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const cloudinary = getCloudinary();
    const folder = isEbook ? "ibaskin_media/ebooks" : "ibaskin_media/images";
    const resourceType = isEbook ? "raw" : "image";

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
      resource_type: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          use_filename: true,
          unique_filename: true,
        },
        (err, res) => {
          if (err || !res) {
            reject(err || new Error("Upload failed"));
          } else {
            resolve(res);
          }
        }
      );
      stream.end(buffer);
    });

    return NextResponse.json({
      url: result.secure_url,
      public_id: result.public_id,
      resource_type: result.resource_type,
      folder,
    });
  } catch (error) {
    console.error("[Admin Upload Error]:", error);
    return NextResponse.json(
      { error: "Failed to upload file to Cloudinary." },
      { status: 500 }
    );
  }
}
