import Link from "next/link";
import styles from "./menu.module.css";
import { useState } from "react";
//import getCookie from '/lib/cookie';

export default function Menu(){

    const [showMe, setShowMe] = useState(false);
    const [isActive, setIsActive] = useState(false);

    function showSearch(){
        setShowMe(!showMe);    
    }

    function showSideMenu() {
        setIsActive(!isActive);

        if(!isActive)
        {
            document.getElementById('menu').parentNode.style.transform = "translateX(-360px)";
        }
        else{
            document.getElementById('menu').parentNode.style.transform = "";
        }

    }

     function search(value){
        location.href = '/search?query=' + value;
     }


    return(
        showMe === false ?
        <div id="menu" className={styles.grid}>
            <div className={styles.item}></div>
            <div >
                <Link href="/">
                    <span className={styles.title}>Rev Rup</span>
                </Link>
            </div>
            <div >
                <Link href="/sermons">
                    <span className={styles.item}>
                        Sermons
                    </span>
                </Link>
            </div>
            <div >
                <Link href="/faqs">
                    <span className={styles.item}>
                        FAQs
                    </span>
                </Link>
            </div>
            <div >
                <Link href="/prayers" className={styles.item}>
                    Prayers
                </Link>
            </div>
            <div>
                <Link href="/teaching" className={styles.item}>
                    Teaching Materials
                </Link>
            </div>
            <div className={styles.search} onClick={showSearch}>
            <svg aria-labelledby="title desc" role="img" width="20" className="hand" >
                <title id="title">Search Icon</title>
                <desc id="desc">A magnifying glass icon.</desc>
                <g fill="none" stroke="black">
                    <path strokeLinecap="square" d="M18.5 18.3l-5.4-5.4"></path>
                    <circle cx="8" cy="8" r="6"></circle>
                </g>
            </svg>
            </div>
            <div className={styles.hamburger} onClick={showSideMenu}>
            <svg viewBox="0 0 100 65" width="30" height="25" className="hand" >
                <rect width="65" height="4"  y="10"></rect>
                <rect y="30" width="65" height="4"></rect>
                <rect y="50" width="65" height="4"></rect>
            </svg>
            </div>
            <style jsx>{`
                .show {
                    display: grid;
                    grid-auto-rows: 50px;
                }
                
                .hand{
                    cursor: pointer;
                }

                .hide {
                    display: none;
                }

                .sideMenu {
                    top:0;
                    right:0;
                    position: fixed;
                    height: 100%;
                    width: 360px;
                    background:transparent;
                    z-index:1;
                    transform: translateX(360px);
                    justify-content: center;
                }

                .sideMenu a{
                    color:black;
                    float:right;
                }

                .itemClose{
                    justify-self:end;
                    cursor: pointer;
                    font-size: 16pt;
                    font-weight: bold;
                }

                .transform {
                    transform: translateX(-360px);
                  }   
                
            `}</style>
           
            <div id="sideMenu" className={`sideMenu ${isActive ? "show" : "hide"}`}>
                    <a className="itemClose" onClick={showSideMenu}>X</a>
                    <Link href="/">
                        <span onClick={showSideMenu}>Home</span>
                    </Link>
                    <Link href="/sermons">
                        <span onClick={showSideMenu}>
                            Sermons
                        </span>
                    </Link>
                    <Link href="/faqs">
                        <span onClick={showSideMenu}>
                            FAQs
                        </span>
                    </Link>
                    <Link href="/prayers">
                        <span onClick={showSideMenu}>
                            Prayers
                        </span>
                    </Link>
                    <Link href="/teaching">
                        <span onClick={showSideMenu}>
                            Teaching Materials
                        </span>
                    </Link>
                    <Link href="/login">
                        <span onClick={showSideMenu}>
                            Login
                        </span>
                    </Link>
                </div>
    </div>
        :
        <div className={styles.gridSearch} >
            <div></div>
            <input id="search" type="search" className={styles.searchBox} placeholder="Search" 
                onKeyPress={(ev) => {
                    if (ev.key === "Enter") {
                        ev.preventDefault();
                        search(ev.target.value);
                    }
                }}>
            </input>
        <div className={styles.overlay} onClick={showSearch}> </div>
        </div>
        
    );
}