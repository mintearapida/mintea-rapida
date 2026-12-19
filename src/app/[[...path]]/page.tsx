import { metadataFor, parsePath } from "@/lib/routeData";
import { notFound } from "next/navigation";
import Client from "../Client";

type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props) {
  return metadataFor("/" + ((await params).path ?? []).join("/"));
}
export default async function Page({ params }: Props) {
  const path = "/" + ((await params).path ?? []).join("/");
  if (!parsePath(path)) notFound();
  return <Client />;
}
