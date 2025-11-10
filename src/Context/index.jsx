import { useContext, createContext, useState, useEffect } from "react";
import axios from 'axios'

const StateContext = createContext()

export const StateContextProvider = ({ children }) => {
    const [weather, setWeather] = useState({})
    const [values, setValues] = useState([])
    const [place, setPlace] = useState('Jaipur')
    const [thisLocation, setLocation] = useState('')

    // fetch api
    const fetchWeather = async () => {
        // Debug: Check if API key is loaded
        const apiKey = import.meta.env.VITE_API_KEY;
        if (!apiKey) {
            console.error('API key is missing. Please check your .env file');
            alert('API key is missing. Please check your configuration.');
            return;
        }

        const options = {
            method: 'GET',
            url: 'https://visual-crossing-weather.p.rapidapi.com/forecast',
            params: {
                aggregateHours: '24',
                location: place,
                contentType: 'json',
                unitGroup: 'metric',
                shortColumnNames: 0,
            },
            headers: {
                'X-RapidAPI-Key': apiKey,
                'X-RapidAPI-Host': 'visual-crossing-weather.p.rapidapi.com'
            }
        }

        try {
            console.log('Making API request for location:', place);
            const response = await axios.request(options);
            
            if (!response.data || !response.data.locations) {
                throw new Error('Invalid response format from API');
            }

            const thisData = Object.values(response.data.locations)[0];
            setLocation(thisData.address);
            setValues(thisData.values);
            setWeather(thisData.values[0]);
        } catch (e) {
            console.error('API Error:', e.response ? {
                status: e.response.status,
                statusText: e.response.statusText,
                data: e.response.data
            } : e.message);

            if (e.response?.status === 403) {
                alert('API access denied. Please check if your API key is valid and has an active subscription to the Visual Crossing Weather API on RapidAPI.');
            } else if (e.response?.status === 429) {
                alert('API rate limit exceeded. Please try again later.');
            } else {
                alert('Error fetching weather data. Please check the console for more details.');
            }
        }
    }

    useEffect(() => {
        fetchWeather()
    }, [place])

    useEffect(() => {
        console.log(values)
    }, [values])

    return (
        <StateContext.Provider value={{
            weather,
            setPlace,
            values,
            thisLocation,
            place
        }}>
            {children}
        </StateContext.Provider>
    )
}

export const useStateContext = () => useContext(StateContext)