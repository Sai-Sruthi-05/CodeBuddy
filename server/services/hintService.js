const aiService = require('./aiService');

class HintService {
    constructor() {
        this.difficultyPrompts = {
            'Easy': {
                'beginner': 'Give a very simple, step-by-step hint for this easy problem. Use simple language and focus on the basic approach.',
                'intermediate': 'Provide a clear hint with the main algorithm approach for this easy problem.',
                'advanced': 'Give a concise hint focusing on optimal solution and time complexity for this easy problem.'
            },
            'Medium': {
                'beginner': 'Break down this medium problem into smaller steps. Explain the key insight needed to solve it.',
                'intermediate': 'Provide a structured hint covering the main algorithm and data structures needed.',
                'advanced': 'Give an advanced hint focusing on optimization techniques and edge cases.'
            },
            'Hard': {
                'beginner': 'This is a challenging problem. Provide a gentle introduction to the core concept and first steps.',
                'intermediate': 'Explain the key algorithmic insight and main approach for this hard problem.',
                'advanced': 'Provide a sophisticated hint covering advanced techniques and optimal approaches.'
            }
        };
    }

    async generateHint(problem, settings = {}) {
        const { apiProvider = 'openai', hintLevel = 'beginner' } = settings;
        const difficulty = problem.difficulty || 'Medium';
        
        const basePrompt = this.difficultyPrompts[difficulty]?.[hintLevel] || 
                          this.difficultyPrompts['Medium']['beginner'];
        
        const fullPrompt = this.buildPrompt(problem, basePrompt, hintLevel);
        
        try {
            const hint = await aiService.generateGeminiResponse(fullPrompt);
            return this.formatHint(hint, hintLevel);
        } catch (error) {
            console.error('Error generating hint:', error);
            return this.getFallbackHint(problem, hintLevel);
        }
    }

    buildPrompt(problem, basePrompt, hintLevel) {
        const context = `
Problem: ${problem.title}
Difficulty: ${problem.difficulty}
Description: ${problem.description?.substring(0, 500) || 'No description available'}

${basePrompt}

Important guidelines:
- Don't give away the complete solution
- Focus on the approach and key insights
- Use clear, ${hintLevel === 'beginner' ? 'simple' : 'technical'} language
- Include time/space complexity hints if relevant
- Keep it concise but helpful
`;

        return context;
    }

    formatHint(hint, hintLevel) {
    if (!hint || typeof hint !== 'string') {
        return this.getFallbackHint({ title: 'the problem' }, hintLevel);
    }

    let formattedHint = hint.trim();

    const emoji = {
        'beginner': '🌟',
        'intermediate': '💡',
        'advanced': '🚀'
    };

    formattedHint = `${emoji[hintLevel]} **Hint:**\n\n${formattedHint}`;

    const encouragements = [
        "\n\n*You've got this! Take it step by step.* 💪",
        "\n\n*Think through it carefully - you're on the right track!* 🎯",
        "\n\n*Remember: every expert was once a beginner.* ⭐"
    ];

    formattedHint += encouragements[Math.floor(Math.random() * encouragements.length)];

    return formattedHint;
}


    getFallbackHint(problem, hintLevel) {
        const fallbacks = {
            'beginner': `🌟 **Hint:**\n\nFor "${problem.title}", start by understanding what the problem is asking. Break it down into smaller steps:\n\n1. What input do you have?\n2. What output do you need?\n3. What's the simplest approach that comes to mind?\n\n*Don't worry about optimization yet - focus on getting a working solution first!* 💪`,
            
            'intermediate': `💡 **Hint:**\n\nFor "${problem.title}", consider:\n\n• What data structure would be most helpful?\n• Is there a pattern you can identify?\n• Can you solve a simpler version first?\n\n*Think about the time and space complexity of your approach.* 🎯`,
            
            'advanced': `🚀 **Hint:**\n\nFor "${problem.title}", focus on:\n\n• Optimal time/space complexity\n• Edge cases and constraints\n• Advanced algorithms or data structures\n\n*Consider if there are multiple approaches and which is most efficient.* ⭐`
        };
        
        return fallbacks[hintLevel] || fallbacks['beginner'];
    }
}

module.exports = new HintService();