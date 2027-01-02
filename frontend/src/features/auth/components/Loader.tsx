type LoaderProps = {
    message?: string;
}

const Loader = ({ message = "Preparing your workspace..." }: LoaderProps) => {
    return (
        <main className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-page px-4 md:gap-5 md:px-6">

            <div className="size-9 flex-none animate-[spin_0.8s_linear_infinite] rounded-full border-[3px] border-white/12 border-t-[#ff2d78] motion-reduce:animate-none min-[375px]:size-10 min-[375px]:border-4 md:size-10.5" />
    
            <p className="m-0 max-w-full wrap-break-word p-0 text-center text-sm font-medium text-text-muted min-[375px]:text-base md:text-lg xl:text-[1.2rem]">
                {message}
            </p>

        </main>
    )
}

export default Loader
