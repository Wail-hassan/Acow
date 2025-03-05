import { Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import acowLogo from "@/assets/acow.png";
import {Navigate, NavLink} from "react-router-dom";
import FullscreenButton from "@/components/FullscreenButton.tsx";

const Header = () => {
  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex-shrink-0 flex items-center">
            <img
              src={acowLogo}
              alt="acow"
              className="h-12 w-auto object-contain"
            />
            <Navigate to={"/"} />
          </div>

          <nav className="hidden sm:flex space-x-8">
            <NavLink to="/admin/events/" className="text-gray-600 hover:text-gray-900">
              All Events
            </NavLink>

            <NavLink to={"/event/"}
                     className="text-gray-600 hover:text-gray-900"
            >
              Current Event
            </NavLink>
          </nav>

          <div className="hidden sm:flex items-center space-x-4">
            <FullscreenButton/>
          </div>

          <div className="flex sm:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5"/>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">

              <DropdownMenuItem>
                <NavLink to="/admin/events/" className="text-gray-600 hover:text-gray-900">
                  All Events
                </NavLink>
              </DropdownMenuItem>


                <DropdownMenuItem>
                  <NavLink to={"/event/"}
                           className="text-gray-600 hover:text-gray-900"
                  >
                    Current Event
                  </NavLink>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <FullscreenButton/>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;