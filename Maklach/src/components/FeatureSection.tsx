import { cn } from "@/lib/utils";
import {
	IconBolt,
	IconShieldCheck,
	IconArrowsExchange,
	IconPhoto,
	IconUsers,
	IconChartBar,
	IconTicket,
	IconLeaf,
} from "@tabler/icons-react";

export function FeaturesSection() {
	const features = [
		{
			title: "Smart Incoming Calls",
			description:
				"Effortlessly manage incoming calls with AI-powered routing for a seamless communication experience.",
			icon: <IconBolt />,
		},
		{
			title: "Personalized Assistants",
			description:
				"Customize your call assistants with tailored settings and voices to perfectly match your brand.",
			icon: <IconShieldCheck />,
		},
		{
			title: "Integrated Campaigns",
			description:
				"Launch and manage outbound call campaigns with ease, reaching your audience effectively.",
			icon: <IconArrowsExchange />,
		},
		{
			title: "Dynamic Knowledge Bases",
			description:
				"Empower your assistants by integrating up-to-date documents and data for intelligent responses.",
			icon: <IconPhoto />,
		},
		{
			title: "Real-Time Communication",
			description:
				"Engage seamlessly via WebRTC or traditional phone calls, ensuring interactive conversations.",
			icon: <IconUsers />,
		},
		{
			title: "Comprehensive Call History",
			description:
				"Access detailed call logs and transcriptions to gain insights and optimize your communication strategy.",
			icon: <IconChartBar />,
		},
		{
			title: "Scalable Infrastructure",
			description:
				"Built on robust cloud services, Maklach Ai grows with your business and handles high volumes effortlessly.",
			icon: <IconTicket />,
		},
		{
			title: "Secure & Sustainable",
			description:
				"Experience a secure, eco-friendly platform designed to meet the demands of modern communication.",
			icon: <IconLeaf />,
		},
	];
	return (
		<section className="my-20 py-14">
			<div className="flex flex-col items-center gap-2 space-y-4 mx-auto my-14 md:px-8 max-w-[63rem] text-center">
				<h1 className="font-bold text-6xl">The Future of Call Management</h1>
				<span className="text-gray-500 text-xl">
					Experience a new era of intelligent telephony with Maklach Ai—seamless call handling, customized assistants, and actionable insights at your fingertips.
				</span>
			</div>
			<div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 mx-auto py-10 max-w-7xl">
				{features.map((feature, index) => (
					<Feature key={feature.title} {...feature} index={index} />
				))}
			</div>
		</section>
	);
}

const Feature = ({
	title,
	description,
	icon,
	index,
}: {
	title: string;
	description: string;
	icon: React.ReactNode;
	index: number;
}) => {
	return (
		<div
			className={cn(
				"flex flex-col lg:border-r py-10 relative group/feature dark:border-neutral-800",
				(index === 0 || index === 4) && "lg:border-l dark:border-neutral-800",
				index < 4 && "lg:border-b dark:border-neutral-800"
			)}
		>
			{index < 4 && (
				<div className="absolute inset-0 bg-gradient-to-t from-neutral-100 dark:from-neutral-800 to-transparent opacity-0 group-hover/feature:opacity-100 w-full h-full transition duration-200 pointer-events-none" />
			)}
			{index >= 4 && (
				<div className="absolute inset-0 bg-gradient-to-b from-neutral-100 dark:from-neutral-800 to-transparent opacity-0 group-hover/feature:opacity-100 w-full h-full transition duration-200 pointer-events-none" />
			)}
			<div className="relative z-10 mb-4 px-10 text-neutral-600 dark:text-neutral-400">
				{icon}
			</div>
			<div className="relative z-10 mb-2 px-10 font-bold text-lg">
				<div className="group-hover/feature:h-8 group-hover/feature:bg-purple-500 left-0 absolute inset-y-0 bg-neutral-300 dark:bg-neutral-700 rounded-tr-full rounded-br-full w-1 h-6 origin-center transition-all duration-200" />
				<span className="inline-block text-neutral-800 dark:text-neutral-100 transition group-hover/feature:translate-x-2 duration-200">
					{title}
				</span>
			</div>
			<p className="relative z-10 px-10 max-w-xs text-neutral-600 text-sm dark:text-neutral-300">
				{description}
			</p>
		</div>
	);
};
