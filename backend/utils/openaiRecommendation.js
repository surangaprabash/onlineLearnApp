const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const getCourseRecommendations = async (userPrompt, courses) => {
  try {
    const courseDataForPrompt = courses.map(course => ({
      id: course._id.toString(),
      title: course.title,
      description: course.description,
      category: course.category
    }));

    // Improved system message with clearer instructions
    const systemMessage = `You are a course recommendation assistant. Analyze the user's learning goal and recommend relevant courses from the provided list.

INSTRUCTIONS:
1. Respond ONLY with a valid JSON object containing an array of course IDs
2. Use this exact format: {"recommendations": ["course_id_1", "course_id_2", "course_id_3"]}
3. Return an empty array if no courses are relevant: {"recommendations": []}
4. Do not include any other text, explanations, or markdown formatting
5. Only recommend courses that truly match the user's goal`;

    const userMessage = `
AVAILABLE COURSES:
${JSON.stringify(courseDataForPrompt, null, 2)}

USER'S GOAL: "${userPrompt}"

Based on the user's goal above, analyze each course and return ONLY a JSON object with course IDs that match their goal, sorted by relevance.`;

    console.log('Sending request to OpenAI...');
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: userMessage }
      ],
      temperature: 0.1, // Even lower temperature for more consistent JSON output
      max_tokens: 500, // Increased tokens to ensure complete JSON response
      response_format: { type: "json_object" }
    });

    const responseContent = completion.choices[0]?.message?.content;
    
    console.log('Raw OpenAI response:', responseContent); // Debugging

    if (!responseContent) {
      console.error('Empty response from OpenAI');
      return [];
    }

    // Try to parse the JSON response
    try {
      const responseJson = JSON.parse(responseContent);
      
      // Validate the response structure
      if (responseJson && responseJson.recommendations && Array.isArray(responseJson.recommendations)) {
        console.log('Successfully parsed recommendations:', responseJson.recommendations);
        return responseJson.recommendations;
      } else {
        console.warn('Unexpected JSON structure from OpenAI:', responseJson);
        return [];
      }
    } catch (parseError) {
      console.error('JSON parsing error:', parseError.message);
      console.error('Raw content that failed to parse:', responseContent);
      
      // Fallback: try to extract JSON from malformed response
      try {
        // Look for JSON pattern in the response
        const jsonMatch = responseContent.match(/\{[\s\S]*\}/) || responseContent.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const extractedJson = JSON.parse(jsonMatch[0]);
          if (extractedJson.recommendations && Array.isArray(extractedJson.recommendations)) {
            console.log('Extracted recommendations from malformed response:', extractedJson.recommendations);
            return extractedJson.recommendations;
          }
        }
      } catch (fallbackError) {
        console.error('Fallback parsing also failed:', fallbackError.message);
      }
      
      return [];
    }

  } catch (error) {
    console.error('Error getting recommendations from OpenAI:', error.message);
    if (error.response) {
      console.error('OpenAI API response error:', error.response.status, error.response.data);
    }
    return [];
  }
};

module.exports = { getCourseRecommendations };