const aiService = require('./aiService');

class ExplanationService {
    async generateExplanation(problem) {
        const prompt = this.buildExplanationPrompt(problem);
        
        try {
            const explanation = await aiService.generateResponse(prompt, 'openai');
            return this.formatExplanation(explanation);
        } catch (error) {
            console.error('Error generating explanation:', error);
            return this.getFallbackExplanation(problem);
        }
    }

    buildExplanationPrompt(problem) {
        return `
Please explain this LeetCode problem in beginner-friendly terms:

Problem: ${problem.title}
Difficulty: ${problem.difficulty}
Description: ${problem.description?.substring(0, 800) || 'No description available'}

Please provide:
1. A simple explanation of what the problem is asking
2. Key concepts or algorithms involved
3. A general approach to solve it (without giving the exact code)
4. Common pitfalls to avoid
5. Tips for someone new to this type of problem

Use clear, encouraging language suitable for coding beginners. Include examples where helpful.
`;
    }

    formatExplanation(explanation) {
        let formatted = explanation.trim();
        
        
        formatted = `🤔 **Problem Explanation:**\n\n${formatted}`;
        
        
        formatted += `\n\n---\n\n*Remember: Understanding the problem is half the battle! Take your time to think through the approach before coding.* 🧠✨`;
        
        return formatted;
    }

    getFallbackExplanation(problem) {
        return `🤔 **Problem Explanation:**\n\n**Problem:** ${problem.title}\n**Difficulty:** ${problem.difficulty}\n\nThis problem requires you to think step by step:\n\n1. **Understand the Input/Output:** What data are you given and what should you return?\n\n2. **Identify Patterns:** Look for common algorithmic patterns (sorting, searching, dynamic programming, etc.)\n\n3. **Start Simple:** Think of the most straightforward approach first, even if it's not the most efficient.\n\n4. **Consider Edge Cases:** What happens with empty inputs, single elements, or extreme values?\n\n5. **Optimize Later:** Once you have a working solution, think about how to make it faster or use less memory.\n\n**General Tips:**\n• Draw examples on paper\n• Talk through your approach out loud\n• Don't rush to code - spend time planning\n• Test with simple cases first\n\n*Remember: Every expert was once a beginner. You've got this!* 💪🌟`;
    }
}

module.exports = new ExplanationService();