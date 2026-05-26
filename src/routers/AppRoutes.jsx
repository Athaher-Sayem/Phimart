
import { Route, Routes } from 'react-router';
import Home from '../page/Home';
import About from '../page/About';

import MainLayout from '../layouts/MainLayout';
import Shop from '../page/Shop';

const AppRoutes = () => {
    return (
        <div>
            <Routes>
                {/* <Route index element={<Home/>}></Route>
                <Route path="about" element={<About/>}></Route> */}

                <Route element={<MainLayout/>}>
                    <Route path="/" element={<Home/>}></Route>
        
                    <Route path="about" element={<About/>}></Route>
                    <Route path="shop" element={<Shop/>}></Route>
                </Route>

            </Routes>
        </div>
    );
};

export default AppRoutes;