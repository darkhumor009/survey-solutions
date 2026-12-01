export default function BrandLogo() {
  return (
    <svg className="brand-mark" viewBox="0 0 40 40" role="img" aria-label="Survey engineering precision mark">
      <defs>
        <linearGradient id="survey-mark-gradient" x1="4" y1="2" x2="37" y2="39" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0D9488" />
          <stop offset="1" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="survey-mark-sheen" x1="10" y1="4" x2="30" y2="37" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity=".16" />
          <stop offset=".52" stopColor="#FFFFFF" stopOpacity=".02" />
          <stop offset="1" stopColor="#0F172A" stopOpacity=".13" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="12" fill="url(#survey-mark-gradient)" />
      <rect x="1.5" y="1.5" width="37" height="37" rx="11.5" fill="url(#survey-mark-sheen)" stroke="#CCFBF1" strokeOpacity=".36" />
      <circle cx="20" cy="17.5" r="7.25" fill="#0F766E" fillOpacity=".08" stroke="#ECFEFF" strokeOpacity=".78" strokeWidth="1.5" />
      <path d="M20 5.8v3.8m0 15.8v3.8M7.8 17.5h3.8m16.8 0h3.8" fill="none" stroke="#ECFEFF" strokeLinecap="round" strokeWidth="1.65" />
      <circle cx="20" cy="17.5" r="1.35" fill="#FFFFFF" />
      <path d="m11 31.5 9-14 9 14m-20 0h22m-11-14v14M8.5 26h23" fill="none" stroke="#F0FDFA" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
      <path d="M9 26h22" stroke="#99F6E4" strokeLinecap="round" strokeOpacity=".9" strokeWidth="1.15" />
    </svg>
  );
}
