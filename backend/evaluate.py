import pandas as pd
from rouge_score import rouge_scorer

# Load CSV
df = pd.read_csv("evaluation.csv")

# ROUGE scorer
scorer = rouge_scorer.RougeScorer(
    ['rouge1', 'rouge2', 'rougeL'],
    use_stemmer=True
)

results = []

for index, row in df.iterrows():
    ideal = str(row['Ideal_Summary'])
    ai = str(row['AI_Summary'])

    scores = scorer.score(ideal, ai)

    results.append({
        'Report_No': index + 1,
        'ROUGE-1': round(scores['rouge1'].fmeasure, 2),
        'ROUGE-2': round(scores['rouge2'].fmeasure, 2),
        'ROUGE-L': round(scores['rougeL'].fmeasure, 2)
    })

# Convert to table
result_df = pd.DataFrame(results)

print(result_df)

# Save results
result_df.to_csv("rouge_results.csv", index=False)

print("ROUGE evaluation completed!")