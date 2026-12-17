import { useState, useEffect } from "react";

const DelayedMount = ({ delay, children }) => {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const timeout = setTimeout(() => setShow(true), delay);
        return () => clearTimeout(timeout);
    }, [delay]);

    return show ? children : null;
};

export default DelayedMount;
