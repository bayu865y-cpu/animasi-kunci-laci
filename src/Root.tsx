import React from 'react';
import {Composition} from 'remotion';
import {KunciLaci} from './KunciLaci';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="KunciLaci"
				component={KunciLaci}
				durationInFrames={1674}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{}}
			/>
		</>
	);
};
