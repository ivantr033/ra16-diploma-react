import { TopSales } from '../components/TopSales';
import { Catalog } from '../components/Catalog';

export function HomePage() {
    return (
        <>
            <TopSales />
            <Catalog showSearch={false} resetFiltersOnMount />
        </>
    );
}
