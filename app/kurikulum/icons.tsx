import type { SVGProps } from "react";

const paths = {
 dashboard:<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
 kelas:<><path d="M3 9 12 5l9 4-9 4-9-4Z"/><path d="M6 11v6M18 11v6M4 20h16"/></>,
 subject:<><path d="M3 5h18v14H3z"/><path d="M8 5v14M12 9h5M12 13h5"/></>,
 book:<><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z"/><path d="M12 5v15"/></>,
 chart:<><path d="M4 20V5M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/></>,
 star:<path d="m12 3 3 6 6 .8-4.5 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.8l6-.8 3-6Z"/>,
 report:<><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v5h4M8 12h8M8 16h6"/></>,
 person:<><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.3 3-5 7-5s6.3 1.7 7 5"/></>,
 search:<><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></>,
 bell:<><path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4l2-2Z"/><path d="M10 21h4"/></>,
 settings:<><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></>,
 menu:<path d="M4 7h16M4 12h16M4 17h16"/>,
 plus:<path d="M12 5v14M5 12h14"/>,
 filter:<path d="M4 6h16M7 12h10M10 18h4"/>,
 download:<><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></>,
 edit:<path d="m4 20 4-1 11-11-3-3L5 16l-1 4ZM14 7l3 3"/>,
 eye:<><path d="M2.5 12s3.5-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.5 5.5-9.5 5.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
 calendar:<><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></>,
 logout:<><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></>,
} as const;
export type IconName=keyof typeof paths;
export default function Icon({name,size=20,...rest}:{name:IconName;size?:number}&Omit<SVGProps<SVGSVGElement>,"name">){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{paths[name]}</svg>}
