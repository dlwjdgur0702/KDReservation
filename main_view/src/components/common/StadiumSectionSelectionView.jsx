import ssgLandersField from "@/assets/ssg_landers_field.png";

const StadiumSectionSelectionView = ({ sections, onSectionClick }) => {
    const color = {
        off: "rgba(255,0,0,0.0)",
        on: "rgba(255,0,0,0.6)",
    };

    if (!sections) {
        return null;
    }
    
    return (
        <div style={{ position: "relative", display: "inline-block" }}>
            <img
                src={ssgLandersField}
                alt="SSG 랜더스 필드"
                style={{ display: "block" }}
            />

            {/*  섹션 겹치는 뷰  */}
            <svg
                viewBox="0 0 1200 1410"
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                }}
            >
                {sections.map((section) => {
                    return (
                        <polygon
                            key={section.id}
                            points={section.sectionLayout}
                            fill={color.off}
                            style={{
                                cursor: "pointer",
                                transition: "fill 0.2s",
                            }}
                            onMouseEnter={(e) =>
                                (e.target.style.fill = color.on)
                            }
                            onMouseLeave={(e) =>
                                (e.target.style.fill = color.off)
                            }
                            onClick={() => onSectionClick(section)}
                        />
                    );
                })}
            </svg>
        </div>
    );
};

export default StadiumSectionSelectionView;