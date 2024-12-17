import { useState } from "react";

const Switcher = ({ initial = false, onClick, disabled = false, disabledMessage = "" }) => {
    const [isOn, setIsOn] = useState(initial); // Initialize the state with the 'initial' prop
    console.log("🚀 ~ Switcher ~ isOn:", isOn);

    const toggleSwitch = () => {
        setIsOn(!isOn); // Toggle the internal state
        if (onClick) {
            onClick(!isOn); // Pass the updated value back to the parent component
        }
    };

    return (
        <div
            onClick={toggleSwitch}
            style={{
                width: '50px',
                height: '25px',
                borderRadius: '25px',
                backgroundColor: isOn ? '#4caf50' : '#ccc',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease',
            }}
        >
            <div
                style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#fff',
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    left: isOn ? '27px' : '3px',
                    transition: 'left 0.3s ease',
                }}
            ></div>
        </div>
    );
};

export default Switcher;
