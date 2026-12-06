import { DiscordLogoIcon, TwitterLogoIcon } from "@radix-ui/react-icons";
import { PhoneIcon } from "lucide-react"; // Using a Phone icon to match the telephony theme
import Link from "next/link";

const footerNavs = [
	{
		label: "Product",
		items: [
			{
				href: "/assistants",
				name: "Create Assistant",
			},
			{
				href: "/dashboard",
				name: "Dashboard",
			},
			{
				href: "/#how-it-works",
				name: "How it works",
			},
		],
	},
	{
		label: "Resources",
		items: [
			{
				href: "https://github.com/harshcodesdev/MaklachAI#readme",
				name: "Documentation",
			},
			{
				href: "https://github.com/harshcodesdev/MaklachAI/issues",
				name: "Issues",
			},
		],
	},
];

export function SiteFooter() {
	return (
		<footer>
			<div className="mx-auto xl:pb-2 w-full max-w-screen-xl">
				<div className="md:flex md:justify-between gap-4 px-8 py-16 p-4 sm:pb-16">
					<div className="flex flex-col gap-4 mb-12">
						<Link className="flex items-center text-md" href="/">
							<PhoneIcon className="w-6 h-6 text-purple-600/70 dark:text-purple-400/70" />
							<span className="ml-2">Maklach AI</span>
						</Link>
					</div>
					<div className="gap-8 sm:gap-10 grid grid-cols-1 sm:grid-cols-2">
						{footerNavs.map((nav) => (
							<div key={nav.label}>
								<h2 className="mb-6 font-medium text-gray-900 text-sm dark:text-white uppercase tracking-tighter">
									{nav.label}
								</h2>
								<ul className="gap-2 grid">
									{nav.items.map((item) => (
										<li key={item.name}>
											<Link
												href={item.href}
												className="font-[450] text-gray-400 text-sm hover:text-gray-200 duration-200 cursor-pointer"
											>
												{item.name}
											</Link>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>

				<div className="flex sm:flex sm:flex-row flex-col sm:justify-between sm:items-center gap-2 border-neutral-700/20 px-8 py-4 rounded-md">
					<span className="text-gray-500 text-sm sm:text-center dark:text-gray-400">
						Copyright © {new Date().getFullYear()}{" "}
						<Link href="/" className="cursor-pointer">
							Maklach AI
						</Link>
						. All Rights Reserved.
					</span>
				</div>
			</div>
		</footer>
	);
}
