type LoaderProps = {
    message?: string;
}

const Loader = ({ message = "Preparing your workspace..." }: LoaderProps) => {
    return (
        <main className="flex min-h-screen w-full flex-col items-center justify-center gap-[1.2rem] bg-page">

            <div className="h-10.5 w-10.5 flex-[0_0_42px] animate-[spin_0.8s_linear_infinite] rounded-full border-4 border-white/12 border-t-[#ff2d78] motion-reduce:animate-none" />

            <p className="m-0 whitespace-nowrap p-0 text-center text-[1.2rem] font-medium text-text-muted">
                {message}
            </p>

        </main>
    )
}

export default Loader