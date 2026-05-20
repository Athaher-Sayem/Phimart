
import { Route, Routes } from 'react-router';
import Home from '../page/Home/home';
import About from '../About';
import Products from '../page/Product/Products';
import MainLayout from '../layouts/MainLayout';

const AppRoutes = () => {
    return (
        <div>
            <Routes>
                {/* <Route index element={<Home/>}></Route>
                <Route path="about" element={<About/>}></Route> */}

                <Route element={<MainLayout/>}>
                    <Route path="/" element={<Home/>}></Route>
                    <Route path="Products" element={<Products/>}></Route>
                    <Route path="about" element={<About/>}></Route>
                </Route>

            </Routes>
        </div>
    );
};

export default AppRoutes;