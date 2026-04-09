import ssgLandersField from "@/assets/ssg_landers_field.png";
import { useNavigate } from "react-router-dom";
import { seatSectionSelectors } from "@/store";

const StadiumSectionPage = () => {
    const navigate = useNavigate();
    const sections = seatSectionSelectors.useSections();
    const loading = seatSectionSelectors.useLoading();
    const error = seatSectionSelectors.useError();

    const color = {
        off: "rgba(255,0,0,0.0)",
        on: "rgba(255,0,0,0.6)",
    };

    const handleClick = () => {
        navigate("/stadium/viewpoint/1");
    };
    return (
        <div>
            {/*  구장 이미지  */}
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
                    {/* {sections.map((section) => {
                        <polygon 
                            points={section.sectionLayout}
                            fill={color.off}
                            style={{ cursor: 'pointer', transition: 'fill 0.2s' }}
                            onMouseEnter={(e) => e.target.style.fill = color.on}
                            onMouseLeave={(e) => e.target.style.fill = color.off}
                            onClick={handleClick}
                             />
                    })} */}
                    <polygon
                        points="488.3131924157335,639.6883339934825 471.40969531674864,663.5936980916284 486.4743182543377,672.6466170400388 497.71974101056605,679.0826766049241 509.7431489889235,685.0236546648184 522.6859940479789,660.1988534859746 504.58015615115823,650.2264974568664"
                        fill={color.off}
                        style={{ cursor: "pointer", transition: "fill 0.2s" }}
                        onMouseEnter={(e) => (e.target.style.fill = color.on)}
                        onMouseLeave={(e) => (e.target.style.fill = color.off)}
                        onClick={handleClick}
                    />
                    <polygon
                        points="526.9295498050462,662.1791795059393 540.7918319447995,668.5445131415403 556.9880697509398,673.2124244743143 551.0470916910455,699.4517442388473 534.1435945920606,694.7838329060731 514.5525121802665,687.1454325433521"
                        fill={color.off}
                        style={{ cursor: "pointer", transition: "fill 0.2s" }}
                        onMouseEnter={(e) => (e.target.style.fill = color.on)}
                        onMouseLeave={(e) => (e.target.style.fill = color.off)}
                    />
                </svg>
            </div>
        </div>
    );
};

export default StadiumSectionPage;
