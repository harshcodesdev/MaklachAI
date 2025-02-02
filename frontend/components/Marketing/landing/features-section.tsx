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
			title: "Instant Event Registration",
			description:
				"Easily register your child for the event with just a few clicks, ensuring a hassle-free experience for parents.",
			icon: <IconBolt />, 
		},
		{
			title: "Secure Event Tickets",
			description:
				"Get tickets that are verified and secure, so you can focus on having fun at the event without worrying about ticket issues.",
			icon: <IconShieldCheck />, 
		},
		{
			title: "Effortless Ticket Transfer",
			description:
				"Easily transfer or share tickets with family and friends without any extra stress or hassle.",
			icon: <IconArrowsExchange />, 
		},
		{
			title: "Event Keepsakes",
			description:
				"Each event comes with a special keepsake for you and your child, helping create lasting memories.",
			icon: <IconPhoto />, 
		},
		{
			title: "Fun for the Whole Family",
			description:
				"Engage in fun activities, games, and experiences designed for children and parents to enjoy together.",
			icon: <IconUsers />, 
		},
		{
			title: "Event Tracking and Notifications",
			description:
				"Stay updated with real-time notifications and details about the event, so you and your family never miss out.",
			icon: <IconChartBar />, 
		},
		{
			title: "Access to Multiple Events",
			description:
				"One ticket can give you access to a series of family-friendly events, perfect for festivals or community gatherings.",
			icon: <IconTicket />, 
		},
		{
			title: "Sustainable and Stress-Free",
			description:
				"Our platform ensures that your event experience is eco-friendly and smooth, from start to finish.",
			icon: <IconLeaf />, 
		},
	];
	return (
		<section className='my-20 py-14'>
			<div className='flex flex-col items-center gap-2 space-y-4 mx-auto my-14 md:px-8r max-w-[63rem] text-center'>
				<h1 className='font-bold text-6xl'>The Future of Event Experiences</h1>
				<span className='text-gray-500 text-xl'>
					More visibility, greater control, and an enjoyable experience for families. A
					next-generation event platform that helps you engage with your community and 
					create memorable experiences with ease. You make the rules.
				</span>
			</div>
			<div className='relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 mx-auto py-10 max-w-7xl'>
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
				"flex flex-col lg:border-r  py-10 relative group/feature dark:border-neutral-800",
				(index === 0 || index === 4) && "lg:border-l dark:border-neutral-800",
				index < 4 && "lg:border-b dark:border-neutral-800"
			)}
		>
			{index < 4 && (
				<div className='absolute inset-0 bg-gradient-to-t from-neutral-100 dark:from-neutral-800 to-transparent opacity-0 group-hover/feature:opacity-100 w-full h-full transition duration-200 pointer-events-none' />
			)}
			{index >= 4 && (
				<div className='absolute inset-0 bg-gradient-to-b from-neutral-100 dark:from-neutral-800 to-transparent opacity-0 group-hover/feature:opacity-100 w-full h-full transition duration-200 pointer-events-none' />
			)}
			<div className='relative z-10 mb-4 px-10 text-neutral-600 dark:text-neutral-400'>
				{icon}
			</div>
			<div className='relative z-10 mb-2 px-10 font-bold text-lg'>
				<div className='group-hover/feature:h-8 group-hover/feature:bg-purple-500 left-0 absolute inset-y-0 bg-neutral-300 dark:bg-neutral-700 rounded-tr-full rounded-br-full w-1 h-6 origin-center transition-all duration-200' />
				<span className='inline-block text-neutral-800 dark:text-neutral-100 transition group-hover/feature:translate-x-2 duration-200'>
					{title}
				</span>
			</div>
			<p className='relative z-10 px-10 max-w-xs text-neutral-600 text-sm dark:text-neutral-300'>
				{description}
			</p>
		</div>
	);
};
