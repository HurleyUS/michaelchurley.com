import Logo from "@/components/ui/logo";
import MenuTop from "@/components/ui/menu-top";
import { ContainerBoxed } from "./containers";

export default async function Header() {
  return (
    <div className="w-full z-50 sticky top-0 left-0 right-0 pointer-events-none">
      <ContainerBoxed>
        <header className="pointer-events-auto flex flex-col items-stretch justify-center text-foreground m-xs md:-mx-md rounded-md shadow-2xl backdrop-blur-md bg-Latte-Base/90 dark:bg-Mocha-Base/80">
          <div className="flex items-center justify-between gap-md p-xs w-full grow rounded-md bg-gradient-to-b from-Latte-Base/95 dark:from-Mocha-Base/90 to-Latte-Crust/95 dark:to-Mocha-Crust/90 shadow-inner shadow-white-600/30">
            <Logo multiplier={0.5} />
            <MenuTop />
          </div>
        </header>
      </ContainerBoxed>
    </div>
  );
}
