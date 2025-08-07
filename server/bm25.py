import sys  # query/datafile 
import json
import math

def tokenize(text):
    return text.lower().split()
k1 = 1.5
b = 0.75
def compute_idf(docs):
    
    N = len(docs)
    idf = {}
    df = {}

    for doc in docs:
        seen = set()
        for word in set(doc):
            if word not in df:
                df[word] = 0
            if word not in seen:
                df[word] += 1
                seen.add(word)

    for word, freq in df.items():
        idf[word] = math.log((N - freq + 0.5) / (freq + 0.5) + 1)
    return idf

def bm25_score(query, doc, idf, avgdl):
    score = 0.0
    doc_len = len(doc)
    freq = {}
    for word in doc:
        freq[word] = freq.get(word, 0) + 1

    for word in query:
        if word not in idf:
            continue
        f = freq.get(word, 0)
        numerator = idf[word] * f * (k1 + 1)
        denominator = f + k1 * (1 - b + b * doc_len / avgdl)
        score += numerator / denominator
    return score
def main():
    if len(sys.argv) < 3:
        print("Usage: python bm25.py <query> <datafile>")
        sys.exit(1)

    query = sys.argv[1]
    datafile = sys.argv[2]
#loads json file
    with open(datafile, 'r', encoding='utf-8') as f:
        jokes = json.load(f)

if __name__ == "__main__":
    main()
