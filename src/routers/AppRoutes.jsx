
import { Route, Routes } from 'react-router';
import Home from '../page/Home/home';
import About from '../About';

const AppRoutes = () => {
    return (
        <div>
            <Routes>
                <Route index element={<Home/>}></Route>
                <Route path="about" element={<About/>}></Route>

            </Routes>
        </div>
    );
};

export default AppRoutes;