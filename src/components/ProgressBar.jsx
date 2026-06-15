const ProgressBar = ({ isProgress, progress }) => {
    if (typeof progress === 'number') {
        const width = Math.max(0, Math.min(100, progress));

        return (
            <div className='bar-track' aria-label={`Progress ${width}%`}>
                <div className='bar-fill' style={{ width: `${width}%` }}></div>
            </div>
        );
    }

    return (
        <>
            {isProgress && <div className='progress'></div>}
        </>
    );
}

export default ProgressBar;
