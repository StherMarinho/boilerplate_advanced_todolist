import React from 'react';
import AuthProvider from './authProvider/authProvider';
import AppLayoutProvider from './appLayoutProvider/appLayoutProvider';
import { BrowserRouter as Router } from 'react-router-dom';
import { AppRouterSwitch } from './routes/appRouterSwitch';

export const App = () => {{/*primeira tag a ser renderizada */}
	return (
		<AuthProvider> {/*contexto de usuario */}
			<AppLayoutProvider>{/*contexto de usuario */}
				<Router>
					<AppRouterSwitch />
				</Router>
			</AppLayoutProvider>
		</AuthProvider>
	);
};
