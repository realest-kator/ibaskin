import subprocess
import sys
import os

# Ensure cloudinary is installed
try:
    import cloudinary
    import cloudinary.uploader
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "cloudinary", "-q"])
    import cloudinary
    import cloudinary.uploader

cloudinary.config(
    cloud_name="xsmuyjy5",
    api_key="354625173968786",
    api_secret="vbwBR5D-gw_xsB3-aW6UeTh9DPk",
    secure=True,
)

BASE_DIR = r"c:\Users\X\Desktop\ibaskin\whattochange"

uploads = [
    ("IMG-20260927-WA0001.jpg.jpeg", "ibaskin_media/images/50-truths-and-the-lies",   "50-truths-and-the-lies"),
    ("IMG-20261002-WA0001.jpg.jpeg", "ibaskin_media/images/interwoven",               "interwoven"),
    ("IMG-20261002-WA0002.jpg.jpeg", "ibaskin_media/images/between-20-and-30",        "between-20-and-30"),
    ("IMG-20261002-WA0003.jpg.jpeg", "ibaskin_media/images/tiny-little-seeds",        "tiny-little-seeds"),
    ("IMG-20261129-WA0024.jpg",      "ibaskin_media/images/tip-toes-to-the-top",      "tip-toes-to-the-top"),
    ("IMG_4595.PNG",                 "ibaskin_media/images/born-of-his-presence",     "born-of-his-presence"),
]

results = {}

for filename, public_id, key in uploads:
    filepath = os.path.join(BASE_DIR, filename)
    if not os.path.exists(filepath):
        print(f"NOT FOUND: {filepath}")
        results[key] = "NOT_FOUND"
        continue
    print(f"Uploading {filename} -> {public_id} ...")
    try:
        response = cloudinary.uploader.upload(
            filepath,
            public_id=public_id,
            overwrite=True,
            resource_type="image",
        )
        url = response["secure_url"]
        print(f"  OK: {url}")
        results[key] = url
    except Exception as e:
        print(f"  ERROR: {e}")
        results[key] = f"ERROR: {e}"

# Write output markdown
out_path = r"c:\Users\X\Desktop\ibaskin\.agents\tasks\cloudinary-urls.md"

lines = ["# Cloudinary URLs", ""]
order = [
    "50-truths-and-the-lies",
    "interwoven",
    "between-20-and-30",
    "tiny-little-seeds",
    "tip-toes-to-the-top",
    "born-of-his-presence",
]
for key in order:
    lines.append(f"## {key}")
    lines.append(results.get(key, "NOT_FOUND"))
    lines.append("")

with open(out_path, "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print(f"\nResults written to: {out_path}")
