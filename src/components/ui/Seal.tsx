/** 朱砂印：holds = 「成立」；waived = 「豁免」（赭石）。纯装饰，文本由旁边的内容承载。 */
export function Seal({
  status,
  animated = false,
  className = "",
}: {
  status: "holds" | "waived";
  animated?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-status={status}
      className={`seal ${animated ? "seal-anim" : ""} ${className}`}
    >
      {status === "holds" ? "成立" : "豁免"}
    </span>
  );
}
