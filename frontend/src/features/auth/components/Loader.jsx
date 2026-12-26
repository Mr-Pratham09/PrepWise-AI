import React from 'react'

const Loader = ({ message = "Preparing your workspace..." }) => {
    return (
        <main className='prepwise-loader'>
            <div className='prepwise-loader__spinner'>
            </div>
            <p className='prepwise-loader__message'>{message}</p>
        </main>
    )
}

export default Loader