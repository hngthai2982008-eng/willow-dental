import { notFound } from "next/navigation";
import { lookup } from "@/server/visits";
import { Problem } from "@/server/db";
import { Manage } from "../../components/Booking";
export const metadata = {
  title: "Manage your demo visit",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function VisitPage({
  params,
}: PageProps<"/visit/[token]">) {
  const { token } = await params;
  const visit = await lookup(token).catch((e) => {
    if (e instanceof Problem && e.status === 404) notFound();
    throw e;
  });
  return <Manage token={token} visit={visit} />;
}
