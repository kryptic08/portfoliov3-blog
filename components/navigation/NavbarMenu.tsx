"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { PenLineIcon, SquareChevronDownIcon } from "lucide-react";
import { JetBrains_Mono } from "next/font/google";

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
});

export const MenuItem = ({
  item,
  icon,
  href,
}: {
  setActive?: (item: string | false) => void; // Made optional since we won't use it
  active?: string | false; // Made optional since we won't use it
  item: string;
  children?: React.ReactNode; // Made optional since we won't use it
  icon?: React.ReactNode;
  href: string;
}) => {
  return (
    <div className="relative">
      <Link href={href}>
        <motion.div
          transition={{ duration: 0.3 }}
          className={`${jetbrains.className} cursor-pointer text-white hover:opacity-[0.9] flex items-center gap-2`}
        >
          {icon && <span className="hidden sm:inline-block">{icon}</span>}
          <span className="hidden sm:inline-block">{item}</span>
          <span className="sm:hidden">{icon}</span>
        </motion.div>
      </Link>
      {/* Dropdown content removed */}
    </div>
  );
};

export const Menu = ({
  children,
}: {
  setActive?: (item: string | false) => void; // Made optional since we won't use it
  children: React.ReactNode;
}) => {
  return (
    <nav className="flex items-center justify-between w-full max-w-7xl mx-auto">
      <Link href="/" className="mr-4 flex items-center space-x-3">
        <div className="relative flex items-center justify-center w-[34px] h-[34px] p-2 bg-transparent rounded-md border border-white/50">
          <Image
            src="/kirby-icon-logo.svg"
            alt="Kirby Logo"
            width={22}
            height={22}
            className="w-full h-full brightness-0 invert pointer-events-none"
            priority
            draggable={false}
          />
        </div>
        <div className="hidden md:flex items-center">
          <span className={`${jetbrains.className} text-white text-2xl`}>
            Blog
          </span>
        </div>
      </Link>
      <div className="flex justify-center space-x-4 items-center">
        {children}
      </div>
    </nav>
  );
};

export const ProductItem = ({
  title,
  description,
  href,
  src,
}: {
  title: string;
  description: string;
  href: string;
  src: string;
}) => {
  return (
    <Link href={href} className="flex space-x-2">
      <Image
        src={src}
        width={140}
        height={70}
        alt={title}
        className="shrink-0 rounded-md shadow-2xl"
      />
      <div>
        <h4 className="text-xl font-bold mb-1 text-black dark:text-white">
          {title}
        </h4>
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          {description}
        </p>
      </div>
    </Link>
  );
};

export const HoveredLink = ({
  children,
  ...rest
}: React.ComponentProps<typeof Link>) => {
  return (
    <Link
      {...rest}
      className="text-white hover:text-white/70 transition-colors"
    >
      {children}
    </Link>
  );
};

interface NavbarMenuProps {
  className?: string;
}

const NavbarMenu = ({ className }: NavbarMenuProps) => {
  // State for active item removed since we don't need dropdown functionality

  return (
    <div className={className}>
      <Menu>
        <MenuItem
          item="Blogs"
          href="/blog"
          icon={<PenLineIcon size={18} />}
        ></MenuItem>
        <MenuItem
          item="Categories"
          href="/categories"
          icon={<SquareChevronDownIcon size={18} />}
        ></MenuItem>
      </Menu>
    </div>
  );
};

export default NavbarMenu;
