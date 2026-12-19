import { metaFor, parsePath } from "@/lib/routeData";
import { notFound } from "next/navigation";
import Client from "../Client";

type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props) {
  const meta = metaFor("/" + ((await params).path ?? []).join("/"));
  return { ...meta, openGraph: meta };
}
export default async function Page({ params }: Props) {
  const path = "/" + ((await params).path ?? []).join("/");
  if (!parsePath(path)) notFound();
  return <Client />;
}
