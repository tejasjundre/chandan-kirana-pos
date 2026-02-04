"use client";

import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";

export default function Dashboard(){

  return (
    <div className="
      min-h-screen
      bg-gradient-to-br
      from-[#0B0F1A]
      via-[#111827]
      to-[#020617]
      text-white
      p-10
    ">

      <Sidebar />

      <h1 className="
        text-5xl font-bold
        mb-10 ml-24
      ">
        Chandan Kirana Dashboard
      </h1>

      {/* Bento Grid */}
      <div className="
        grid grid-cols-3 gap-8 ml-24
      ">

        {/* LIVE BILLING */}
        <GlassCard className="col-span-2 h-[260px]">
          <h2 className="text-2xl mb-4">Live Billing</h2>

          <motion.div
            initial={{opacity:0,x:40}}
            animate={{opacity:1,x:0}}
            className="
              bg-white/10 rounded-xl p-4
            "
          >
            <p>Sugar + ₹50 ↑</p>
            <p>Oil + ₹140 ↑</p>
            <p className="text-3xl mt-4 font-bold">
              Total ₹190
            </p>

            <button className="
              mt-4 px-6 py-3
              rounded-full
              bg-gradient-to-r
              from-purple-500 to-blue-500
              shadow-[0_0_40px_rgba(0,198,255,0.4)]
            ">
              Pay Now
            </button>
          </motion.div>
        </GlassCard>

        {/* INVENTORY CARD */}
        <GlassCard>
          <h3 className="text-xl">Grains</h3>
          <p className="opacity-70">
            124 Items
          </p>
        </GlassCard>

        <GlassCard>
          <h3 className="text-xl">Oils</h3>
          <p className="opacity-70">
            Stock Healthy
          </p>
        </GlassCard>

        <GlassCard>
          <h3 className="text-xl">Customers</h3>
          <p>+12 Today</p>
        </GlassCard>

        <GlassCard>
          <h3 className="text-xl">Revenue</h3>
          <p>₹ 12,450</p>
        </GlassCard>

      </div>
    </div>
  );
}
