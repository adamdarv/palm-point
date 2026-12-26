import { menus, useMenu } from "./hooks/use-menu";

export default function App() {
  const menu = useMenu();

  const MenuElement = menus[menu];

  return (
    <div className="size-full relative">
      <MenuElement />
    </div>
  );
}
