import { isCanonicalPath, metadataFor, parsePath } from "@/lib/routeData";
import { notFound } from "next/navigation";
import Client from "../Client";
import { PublicContentNoScript } from "@/components/PublicContentNoScript";
import { preloadRachetaOrbit } from "../preloadOrbit";

type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props) {
  return metadataFor("/" + ((await params).path ?? []).join("/"));
}
export default async function Page({ params }: Props) {
  const path = "/" + ((await params).path ?? []).join("/");
  if (!parsePath(path) || !isCanonicalPath(path)) notFound();
  // P73/P77: racheta preîncărcată doar pe pagina de start (LCP), nu pe celelalte rute
  if (path === "/") preloadRachetaOrbit();
  return (
    <>
      <PublicContentNoScript path={path} />
      <Client />
    </>
  );
}
