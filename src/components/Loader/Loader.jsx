import React from 'react'
import './Loader.css';
const Loader = () => {
    return (
        <div className="w-full h-full absolute top-0 left-0 right-0 bottom-0 z-[99999] flex items-center justify-center">
            <div class="loading-wave">
                <div class="loading-bar"></div>
                <div class="loading-bar"></div>
                <div class="loading-bar"></div>
                <div class="loading-bar"></div>
            </div>
        </div>
    )
}
export default Loader
