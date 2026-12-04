/** Single source of truth for the "Get in touch" popup rows (T-032). */
export interface ContactLink {
  label: string;
  detail: string;
  href: string;
  icon: 'email' | 'linkedin' | 'github' | 'x' | 'resume';
  external?: boolean;
}

export const CONTACT_LINKS: ContactLink[] = [
  {
    label: 'Email',
    detail: '4440002+zkMenno@users.noreply.github.com',
    href: 'mailto:4440002+zkMenno@users.noreply.github.com',
    icon: 'email',
  },
  {
    label: 'LinkedIn',
    detail: 'linkedin.com/in/mennovg',
    href: 'https://www.linkedin.com/in/mennovg/',
    icon: 'linkedin',
    external: true,
  },
  {
    label: 'GitHub',
    detail: 'github.com/zkMenno',
    href: 'https://github.com/zkMenno',
    icon: 'github',
    external: true,
  },
  {
    label: 'X',
    detail: 'x.com/zkMenno',
    href: 'https://x.com/zkMenno',
    icon: 'x',
    external: true,
  },
  {
    label: 'Resume',
    detail: 'View my CV',
    href: 'https://docs.google.com/document/d/1SBAiWkowvqnd_c1PqCtAFBnLQki0r9CQMfhFpnH8Zck/edit?usp=sharing',
    icon: 'resume',
    external: true,
  },
];
