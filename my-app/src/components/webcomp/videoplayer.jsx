"use client"

import { useEffect, useRef, useState } from "react"
import { Play, Pause, SkipForward, SkipBack } from "lucide-react"
import { Button } from "@/components/ui/button"
import { videosdata } from "@/data/videos";


export function VideoPlayer() {
   const videoRef = useRef(null)
   const canvasRef = useRef(null)

   const [isPlaying, setIsPlaying] = useState(false)
   const [currentTime, setCurrentTime] = useState(0)
   const [duration, setDuration] = useState(0)
   const [isLoadingFrames, setIsLoadingFrames] = useState(false)
   const [isDragging, setIsDragging] = useState(false)
   const [thumbnails, setThumbnails] = useState([])

   const canvasWidth = 1327

   const formatTime = (time) => {
      const minutes = Math.floor(time / 60)
      const seconds = Math.floor(time % 60)
      return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`
   }

   const togglePlayPause = () => {
      const video = videoRef.current
      if (!video) return

      if (video.paused) {
         video.play()
         setIsPlaying(true)
      } else {
         video.pause()
         setIsPlaying(false)
      }
   }

   const skipBackward = () => {
      const video = videoRef.current
      if (!video) return
      video.currentTime = Math.max(video.currentTime - 10, 0)
   }
   const skipForward = () => {
      const video = videoRef.current
      if (!video) return
      video.currentTime = Math.min(video.currentTime + 10, duration)
   }

   useEffect(() => {
      const video = videoRef.current
      if (!video) return

      video.src = videosdata[1].url
      video.crossOrigin = "anonymous"
      video.preload = "metadata"
      video.load()

      const handleLoadedMetadata = () => {
         setDuration(video.duration || 60)
      }

      const handleTimeUpdate = () => {
         if (!isDragging) {
            setCurrentTime(video.currentTime)
         }
      }

      video.addEventListener("loadedmetadata", handleLoadedMetadata)
      video.addEventListener("timeupdate", handleTimeUpdate)

      return () => {
         video.removeEventListener("loadedmetadata", handleLoadedMetadata)
         video.removeEventListener("timeupdate", handleTimeUpdate)
      }
   }, [isDragging])

   useEffect(() => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas || !duration) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const generateThumbnails = async () => {
         setIsLoadingFrames(true)
         const frames = []

         const tempVideo = document.createElement("video")
         tempVideo.src = video.src
         tempVideo.crossOrigin = "anonymous"
         tempVideo.muted = true
         await tempVideo.play().catch(() => { })
         tempVideo.pause()

         canvas.width = 160
         canvas.height = 90

         const THUMB_COUNT = 60

         for (let i = 0; i < THUMB_COUNT; i++) {
            const time = (duration / THUMB_COUNT) * i
            tempVideo.currentTime = time

            await new Promise((resolve) => {
               tempVideo.onseeked = () => {
                  ctx.drawImage(tempVideo, 0, 0, canvas.width, canvas.height)
                  frames.push(canvas.toDataURL("image/jpeg"))
                  resolve(true)
               }
            })
         }

         setThumbnails(frames)
         setIsLoadingFrames(false)
      }

      generateThumbnails()
   }, [duration])


   return (
      <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
         <canvas ref={canvasRef} className="hidden" />

         <div className="flex-1 flex items-center justify-center bg-white p-8 border-b border-blue-100">
            <div
               className="relative rounded-lg overflow-hidden shadow-2xl bg-gray-900"
               style={{ width: canvasWidth * 0.6, height: 450 }}
            >
               <video ref={videoRef} className="w-full h-full object-contain" playsInline />
            </div>
         </div>

         <div className="bg-white border-b border-blue-100 px-8 py-5 flex items-center justify-center gap-4 shadow-sm">
            <Button
               size="icon"
               variant="ghost"
               onClick={skipBackward}
               className="h-10 w-10 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
            >
               <SkipBack className="h-4 w-4" />
            </Button>

            <Button
               size="icon"
               onClick={togglePlayPause}
               className="h-14 w-14 rounded-full bg-blue-500 hover:bg-blue-600 text-white shadow-lg hover:shadow-xl transition-all"
            >
               {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-0.5" />}
            </Button>

            <Button
               size="icon"
               variant="ghost"
               onClick={skipForward}
               className="h-10 w-10 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
            >
               <SkipForward className="h-4 w-4" />
            </Button>
            <span className="text-blue-700 tabular-nums text-sm font-semibold">{formatTime(currentTime)}</span>/
            <span className="text-blue-500 tabular-nums text-sm font-semibold">{formatTime(duration)}</span>
         </div>

         <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-t border-blue-100 py-4">
            <div className="relative mx-auto px-8">
               <div className="flex gap-1 overflow-hidden rounded-md">
                  {thumbnails.map((src, index) => {
                     const time = (duration / thumbnails.length) * index
                     return (
                        <img
                           key={index}
                           src={src}
                           alt="frame"
                           className="h-20 flex-1 object-cover cursor-pointer hover:opacity-80"
                           onClick={() => {
                              videoRef.current.currentTime = time
                              setCurrentTime(time)
                           }}
                        />
                     )
                  })}
               </div>
               <div className="absolute left-8 right-8 top-0 h-20 pointer-events-none">
                  <div
                     className="h-full bg-blue-500/20"
                     style={{
                        width: `${(currentTime / duration) * 100 || 0}%`,
                     }}
                  />
               </div>
               <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.01}
                  value={currentTime}
                  onChange={(e) => {
                     const time = Number(e.target.value)
                     videoRef.current.currentTime = time
                     setCurrentTime(time)
                  }}
                  className="absolute left-8 right-8 bottom-[-8px] w-[calc(100%-4rem)] cursor-pointer opacity-0"
               />

               {isLoadingFrames && (
                  <div className="text-center text-blue-600 text-sm mt-2">
                     Generating timeline thumbnails…
                  </div>
               )}
            </div>
         </div>
      </div>
   )
}
