import { VideoPlayer } from "@/components/webcomp/videoplayer";
import Image from "next/image";

export default function Home() {
   return (
      <div className="my-10 h-[150vh]">
         <VideoPlayer />
      </div>
   );
}
