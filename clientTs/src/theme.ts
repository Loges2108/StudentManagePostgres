import {createTheme, type Theme} from '@mui/material/styles';

const theme : Theme = createTheme({
    components: {
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    fontSize: '0.875rem',
                    padding: '6px 10px',
                },
            },
        },

    }});

    export default theme;