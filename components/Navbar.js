"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import gsap from "gsap";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  const navRef = useRef(null);
  const logoRef = useRef(null);
  const linksRef = useRef([]);
  linksRef.current = [];

  const addLinkRef = (el) => {
    if (el && !linksRef.current.includes(el)) linksRef.current.push(el);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(navRef.current, { autoAlpha: 0, y: -24 });
      gsap.set(logoRef.current, { autoAlpha: 0, scale: 0.6, rotate: -8 });
      gsap.set(linksRef.current, { autoAlpha: 0, y: -8 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.to(navRef.current, { autoAlpha: 1, y: 0, duration: 0.5 })
        .to(
          logoRef.current,
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            duration: 0.6,
            ease: "back.out(2)",
          },
          "-=0.3"
        )
        .to(
          linksRef.current,
          { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08 },
          "-=0.35"
        );
    }, navRef);

    return () => ctx.revert();
  }, []);

  function onLogoEnter() {
    gsap.to(logoRef.current, {
      scale: 1.12,
      rotate: -6,
      duration: 0.35,
      ease: "power2.out",
    });
  }
  function onLogoLeave() {
    gsap.to(logoRef.current, {
      scale: 1,
      rotate: 0,
      duration: 0.45,
      ease: "elastic.out(1, 0.5)",
    });
  }

  function onLinkEnter(e) {
    gsap.to(e.currentTarget, { y: -2, duration: 0.2, ease: "power2.out" });
  }
  function onLinkLeave(e) {
    gsap.to(e.currentTarget, { y: 0, duration: 0.3, ease: "power2.out" });
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
  }

  const initials = user?.name
    ? user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "";

  return (
    <nav className="nav" ref={navRef}>
      <Link
        href="/"
        className="brand"
        ref={logoRef}
        onMouseEnter={onLogoEnter}
        onMouseLeave={onLogoLeave}
      >
        <Image
          src="/logo.png"
          alt="LearnWithMe"
          width={36}
          height={36}
          priority
          className="brand-logo"
        />
      </Link>

      <Link
        href="/"
        ref={addLinkRef}
        onMouseEnter={onLinkEnter}
        onMouseLeave={onLinkLeave}
      >
        Home
      </Link>
      <Link
        href="/about"
        ref={addLinkRef}
        onMouseEnter={onLinkEnter}
        onMouseLeave={onLinkLeave}
      >
        About
      </Link>

      <span className="spacer" />

      <ThemeToggle />

      {user ? (
        <>
          <Link
            href="/profile"
            className="nav-avatar"
            ref={addLinkRef}
            onMouseEnter={onLinkEnter}
            onMouseLeave={onLinkLeave}
          >
            <span className="avatar-mini">{initials}</span>
            {user.name}
          </Link>
          <a
            href="#"
            ref={addLinkRef}
            onMouseEnter={onLinkEnter}
            onMouseLeave={onLinkLeave}
            onClick={(e) => {
              e.preventDefault();
              logout();
            }}
          >
            Logout
          </a>
        </>
      ) : (
        <>
          <Link
            href="/login"
            ref={addLinkRef}
            onMouseEnter={onLinkEnter}
            onMouseLeave={onLinkLeave}
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="btn-nav"
            ref={addLinkRef}
            onMouseEnter={onLinkEnter}
            onMouseLeave={onLinkLeave}
          >
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}
