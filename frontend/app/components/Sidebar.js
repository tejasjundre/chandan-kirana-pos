"use client";
import { motion } from "framer-motion";

const items = ["🏠","🧾","📦","👤","📊","⚙️"];

export default function Sidebar(){
  return (
    <div className="fixed left-6 top-1/2 -translate-y-1/2">
      <div className="
        flex flex-col gap-6 p-4
        bg-white/10 backdrop-blur-2xl
        border border-white/10
        rounded-[28px]
        shadow-2xl
      ">
        {items.map((icon,i)=>(
          <motion.div
            key={i}
            whileHover={{
              y:-4,
              scale:1.15
            }}
            transition={{
              type:"spring",
              stiffness:300,
              damping:18
            }}
            className="
              text-2xl cursor-pointer
              p-3 rounded-xl
              hover:bg-gradient-to-br
              from-purple-500 to-blue-500
            "
          >
            {icon}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
