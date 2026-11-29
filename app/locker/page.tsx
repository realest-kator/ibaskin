import IBaskinAdmin from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "iBaskin Admin",
  robots: { index: false, follow: false },
};

export default function LockerPage() {
  return <IBaskinAdmin />;
}
