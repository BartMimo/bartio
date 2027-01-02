import type { Metadata } from "next";
import Gids, { gidsMeta } from "@/components/Gids";
import { diensten } from "@/data/gids";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => diensten.map((d) => ({ slug: d.pad.split("/").pop()! }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { return gidsMeta(`/diensten/${(await params).slug}`); }
export default async function Dienst({ params }: Props) { return <Gids pad={`/diensten/${(await params).slug}`} />; }
