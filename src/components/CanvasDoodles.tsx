import React from 'react';

/**
 * Hand-drawn organic curved line doodles, spirals, sunburst ticks, and waves
 * framing the viewport and floating gently around the 3D project disc.
 */
export const CanvasDoodles: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-[5] select-none"
    >
      {/* Top-left flowing amber & coral curved ribbons */}
      <svg
        className="absolute -top-3 left-0 sm:left-3 w-56 sm:w-72 h-44 opacity-80"
        viewBox="0 0 280 170"
        fill="none"
      >
        <path
          d="M8 148 C 28 110, 6 72, 42 58 C 76 46, 62 92, 98 74 C 128 58, 118 18, 158 22"
          stroke="#E79C3E"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M68 -4 C 76 32, 110 38, 112 4"
          stroke="#E8846F"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M-6 112 C 18 124, 34 102, 54 118 C 72 132, 96 112, 112 128"
          stroke="#EA8E76"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M178 14 C 194 4, 212 20, 200 32 C 190 42, 214 52, 234 32"
          stroke="#D7A75E"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Top-center & top-right curved loops + coral spiral */}
      <svg
        className="hidden md:block absolute top-10 left-[38%] w-48 h-24 opacity-70"
        viewBox="0 0 190 90"
        fill="none"
      >
        <path
          d="M14 48 C 34 18, 56 54, 78 30 C 94 12, 114 42, 136 26"
          stroke="#E5A246"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="hidden sm:block absolute top-12 right-2 sm:right-6 w-52 h-36 opacity-80"
        viewBox="0 0 210 140"
        fill="none"
      >
        <path
          d="M16 34 C 30 12, 48 30, 34 44 C 22 56, 44 66, 62 40 C 74 22, 92 38, 80 54"
          stroke="#E8846F"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M128 6 C 148 30, 128 64, 166 58 C 186 55, 198 34, 184 20"
          stroke="#E5A243"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M146 92 C 162 76, 174 102, 190 84 C 200 72, 206 88, 208 102"
          stroke="#88B55B"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>

      {/* Mid-left organic curved accent & sunburst ticks */}
      <svg
        className="hidden lg:block absolute top-[17%] left-[27%] w-20 h-16 opacity-75"
        viewBox="0 0 72 60"
        fill="none"
      >
        <path
          d="M18 24 L9 12 M28 18 L29 6 M38 22 L49 12"
          stroke="#E59A3C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="hidden sm:block absolute top-[44%] left-1 w-16 h-40 opacity-70"
        viewBox="0 0 64 160"
        fill="none"
      >
        <path
          d="M6 18 C 32 32, 10 64, 34 82 C 50 94, 18 124, 36 146"
          stroke="#E49E48"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      {/* Subtle 4-point sketchbook stars & curved swooshes near hero copy */}
      <svg
        className="hidden md:block absolute top-[47%] left-[41%] w-16 h-16 opacity-70"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M28 8 Q29 22 43 23 Q29 24 28 38 Q27 24 13 23 Q27 22 28 8 Z"
          stroke="#C8935B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M46 36 L52 42 M52 36 L46 42" stroke="#C8935B" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M10 46 C 18 40, 26 50, 34 44" stroke="#E59A3C" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      {/* Upper-left & lower-left sunburst & curved arc framing the 3D disc */}
      <svg
        className="hidden lg:block absolute top-[21%] left-[58%] w-24 h-24 opacity-80"
        viewBox="0 0 96 96"
        fill="none"
      >
        <path
          d="M22 52 L10 38 M34 44 L30 26 M48 46 L54 28"
          stroke="#E89D3C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M60 16 C 72 8, 86 22, 76 34"
          stroke="#E8846F"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="hidden lg:block absolute bottom-[22%] left-[54%] w-24 h-24 opacity-75"
        viewBox="0 0 96 96"
        fill="none"
      >
        <path
          d="M28 24 C 14 38, 18 62, 38 72"
          stroke="#E89D3C"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M48 56 L58 68 M36 62 L40 76"
          stroke="#E89D3C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-left curved olive stem, golden loops & zig-zag scribble */}
      <svg
        className="absolute bottom-0 left-0 sm:left-4 w-64 sm:w-80 h-32 opacity-80"
        viewBox="0 0 310 124"
        fill="none"
      >
        <path
          d="M6 74 C 26 52, 56 80, 34 94 C 16 104, 20 72, 54 64 C 82 58, 92 80, 118 70"
          stroke="#E59A3C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M52 22 L62 35 L67 18 L77 32 L82 16"
          stroke="#E2B05E"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M128 122 C 134 98, 154 90, 150 66"
          stroke="#898055"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M168 92 C 184 74, 204 106, 224 84 C 238 68, 256 96, 278 78"
          stroke="#E88D72"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-center playful violet wave loop */}
      <svg
        className="hidden md:block absolute bottom-2 left-[47%] w-48 h-24 opacity-80"
        viewBox="0 0 190 92"
        fill="none"
      >
        <path
          d="M12 60 C 24 28, 46 28, 44 58 C 42 76, 68 32, 82 48 C 96 64, 114 36, 142 52 C 158 60, 172 44, 180 34"
          stroke="#7E6EE2"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-right emerald & lavender curved waves + soft dots */}
      <svg
        className="hidden sm:block absolute bottom-4 right-2 sm:right-6 w-44 h-28 opacity-80"
        viewBox="0 0 176 112"
        fill="none"
      >
        <path
          d="M18 82 C 42 52, 68 86, 98 44 C 114 22, 134 46, 156 26"
          stroke="#84B857"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M66 96 C 84 78, 102 104, 126 84 C 142 70, 154 88, 168 74"
          stroke="#9282E4"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="34" cy="96" r="4.5" fill="#EBB49A" opacity="0.7" />
        <circle cx="54" cy="99" r="3" fill="#EBB49A" opacity="0.65" />
      </svg>
    </div>
  );
};
