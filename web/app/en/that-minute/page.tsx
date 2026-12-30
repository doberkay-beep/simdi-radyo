import Dakika from "@/components/Dakika";
import SayfaSema from "@/components/SayfaSema";
import { dakikaIlk, dakikaMeta, yilbasiHaftasi, type DakikaParam } from "@/lib/dakika-sayfa";
import "../../dakika.css";

export const generateMetadata = ({ searchParams }: { searchParams: DakikaParam }) => dakikaMeta("en", searchParams);

export default async function Sayfa({ searchParams }: { searchParams: DakikaParam }) {
  return (
    <>
      <SayfaSema meta={await dakikaMeta("en", Promise.resolve({}))} />
      <Dakika dil="en" yilbasi={yilbasiHaftasi()} ilk={await dakikaIlk(searchParams)} />
    </>
  );
}
