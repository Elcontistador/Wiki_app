const form = document.querySelector(".wiki-app__form")
const searchInput = document.querySelector(".wiki-app__form-search-input")
const errorMsg = document.querySelector(".wiki-app__error-msg")
const resultsDisplay = document.querySelector(".wiki-app__results")
const loader = document.querySelector(".wiki-app__loader")

form.addEventListener("submit", handleSubmit)

searchInput.addEventListener("input", () => {
    // Si le champ est complètement vide
    if (searchInput.value === "") {
        resultsDisplay.textContent = "" 
        errorMsg.textContent = ""       
    }
})

function handleSubmit(e){
    e.preventDefault()

    const trimmedInput = searchInput.value.trim()

    if(trimmedInput === "") {
        errorMsg.textContent = "La recherche ne peut pas être vide"
        resultsDisplay.textContent = ""
    } else {
        wikiApiCall(trimmedInput)
    }
}

async function wikiApiCall(searchQuery) {
    errorMsg.textContent=""
    resultsDisplay.textContent=""
    loader.classList.add("js-loader-active")
    const url = `https://fr.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${searchQuery}&gsrlimit=30&prop=extracts&explaintext&exchars=150&exintro&format=json&origin=*`

    let data
    try{
        const response = await fetch(url)
        if(!response.ok) {
            throw new Error()
        }
        data = await response.json()
        // console.log(data)
    }
    catch(error){
        errorMsg.textContent ="Erreur lors de l'appel de données."
        return
    }
    finally {
        loader.classList.remove("js-loader-active")
    }
    if(!data.query) {
        errorMsg.textContent = "Pas de résultat pour cette requête."
        return
    } else {
        createCards(data.query.pages)
    }
}

function createCards(articleData) {
    const fragment = document.createDocumentFragment()

    Object.values(articleData).forEach((article,index) => {
        const card = document.createElement("div")
        card.className = "wiki-app__result-item"

        card.style.animationDelay = `${index * 0.10}s`

        card.innerHTML = `
        <p class="wiki-app__result-title">
            <a
            href=""
            class="wiki-app__result-link-title"
            target="_blank"
            ></a>
        </p>
        <p class="wiki-app__result-snippet"></p>
        `
        const cardLink = card.querySelector(".wiki-app__result-link-title")
        cardLink.textContent = article.title

        cardLink.href = `https://fr.wikipedia.org/?curid=${article.pageid}`
        card.querySelector(".wiki-app__result-snippet").textContent = article.extract ? article.extract : ""

        fragment.appendChild(card)
    })

    resultsDisplay.appendChild(fragment)
}
