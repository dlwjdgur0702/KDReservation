import { useNavigate } from "react-router-dom";
import headerlogo from "../../assets/Gemini_Generated_Image_headerlogo.png"


const MainPage = () => {
    const navigate = useNavigate(); 

    const styles = {
        header: {
            display:"flex",
            justifyContent:"space-between",
            alignItems:"center",
            padding: "10px 20px",
            borderBottom: "1px solid #ddd",
        },
        left : {
            display : "flex",
            alignItems : "center",
            gap : "10px",
        },
        logo : {
            width: "400px",
            height : "400px",
            objectFit : "contain",
        }
    };

    return(
        <div>
            <header style={styles.header}>
            <div style={styles.left}>
                <img src={headerlogo} onClick={() => navigate("/")} alt="headerlogo" style={styles.logo}/>
     
            </div>
            
            <button onClick={() => navigate("/login")}>
            로그인
            </button>
            </header>

            <h3>HIT3 야구 경기 예매 사이트</h3>
        </div>
    )
}
export default MainPage;