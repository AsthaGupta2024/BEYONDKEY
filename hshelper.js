require('dotenv').config();
const axios = require('axios');
const fs = require('fs');
const SOURCE_ACCESS_TOKEN = process.env.SOURCE_ACCESS_TOKEN;
const HUB_BASE_URI = process.env.HUB_BASE_URI;

const searchContactInHubSpot = async (contactEmail) => {

  console.log("Searching for contactEmail:", contactEmail);
  const filters = {
    filterGroups: [
      {
        filters: [
          {
            propertyName: "email", 
            operator: "EQ",
            value: contactEmail,
          },
        ],
      },
    ],
    properties: ["email"],
    limit: 1,
  };
  return searchDataOnHubspot("contacts", filters);
};
async function searchDataOnHubspot(objectType, filters) {
  console.log("hiiiiiiiiiiiiiiiiiiiiiiiiii");
  try {
    console.log("SOURCE_ACCESS_TOKEN", SOURCE_ACCESS_TOKEN);
    console.log("filters", filters);
    console.log("objectType", objectType);
    
    const response = await axios.post(
      `${HUB_BASE_URI}/crm/v3/objects/${objectType}/search`,
      filters,
      {
        headers: {
          Authorization: `Bearer ${SOURCE_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Log the entire response for debugging
    console.log("Full response data:", response.data);

    const results = response.data?.results;
    if (Array.isArray(results) && results.length > 0) {
      return results[0].id;
    } else {
      console.warn("No results found in response.");
      return null;
    }
  } catch (error) {
    console.error(`Error searching ${objectType}:`, error.response?.data || error.message);
    return null;
  }
}


module.exports = {
  searchContactInHubSpot,
};