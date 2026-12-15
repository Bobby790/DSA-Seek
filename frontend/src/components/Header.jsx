import React, { useEffect, useState } from 'react';

export function Header({ stats }) {
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setBlink(b => !b), 600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[#1a3530]">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-[#00e5a0] rounded-sm flex-none"></div>
        <span className="text-[#c8ede3] font-bold text-sm tracking-widest uppercase">
          DSA.SEEK
          <span className={`ml-0.5 ${blink ? 'opacity-100' : 'opacity-0'} transition-opacity`}>_</span>
        </span>
      </div>
      <div className="flex items-center gap-2 text-[10px] tracking-widest text-[#3a6a5a] uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-[#00e5a0] shadow-[0_0_6px_#00e5a0]"></span>
        SYSTEM ACTIVE
      </div>
    </div>
  );
}
