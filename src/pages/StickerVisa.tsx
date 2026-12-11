
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickerVisaBanner from "@/components/StickerVisa/StickerVisaBanner";
import StickerVisaDestinations from "@/components/StickerVisa/StickerVisaCountries";
import StickerVisaProcess from "../components/StickerVisa/StickerVisaProcess";

export default function StickerVisa() {
  return (
      <>

        <Header /><main className="public-content">
        <StickerVisaBanner/>
       
              <StickerVisaDestinations />
              <StickerVisaProcess />
           
           
        
        </main><Footer />
       
      </>
  );
}
