type LoaderProps = {
    message?: string;
}

const Loader = ({ message = "Preparing your workspace..." }: LoaderProps) => {
    return (
        <main className='prepwise-loader'>
            <div className='prepwise-loader__spinner'>
            </div>
            <p className='prepwise-loader__message'>{message}</p>
        </main>
    )
}

export default Loader