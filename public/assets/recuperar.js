const returnUrl=location.origin+"/"
const resetting=new URLSearchParams(location.hash.slice(1)).get('type')==='recovery'
const resetClient=supabase.createClient('https://'+REF+'.supabase.co',PUBLIC_KEY,{auth:{storageKey:'io-reset',persistSession:false,autoRefreshToken:false,detectSessionInUrl:resetting,flowType:'implicit'}})
async function recoverScreen(){
 const target=document.getElementById('app')
 const oldEmail=document.getElementById('email')?.value||''
 const el=id=>document.getElementById(id)
 const {data:{session}}=await resetClient.auth.getSession()
 if (resetting)history.replaceState(null,'',location.pathname)
 const changing=!!(resetting&&session)
 target.innerHTML=`<div class="login"><section><div class="logo"><img src="assets/1002437692.webp" alt="Irmãos Ovos"></div><article>
 <small>IRMÃOS OVOS • ACESSO</small><h1>${changing?'Nova senha':'Recuperar acesso'}</h1>
 <p>${changing?'A nova senha vale para o painel e o APK ADM.':resetting?'O link não é válido. Solicite outro.':'Use o e-mail cadastrado e abra o link no mesmo computador. Mantenha o painel em execução.'}</p>
 <form id="recover">
 ${changing?'<label>Nova senha • mínimo de 8 caracteres<input type="password" required minlength="8" autocomplete="new-password" id="newpass"></label><label>Repita a nova senha<input type="password" required autocomplete="new-password" id="again"></label>':'<label>E-mail da loja<input required type="email" autocomplete="email" id="owner"></label>'}
 <button type="submit" class="main" id="savepass">${changing?'Salvar nova senha':'Enviar link de recuperação'}</button>
 </form>
 <p id="feedback" role="status" style="margin-top:14px;color:#193e79">Não compartilhe o link ou a senha.</p>
 <button id="cancelReset" class="alt">Voltar para entrar</button></article></section></div>`
 if(!changing)el('owner').value=oldEmail
 el('cancelReset').onclick=()=>location.replace(returnUrl)
 el('recover').onsubmit=async e=>{
 e.preventDefault()
 const say=s=>el('feedback').textContent=s
 if(el('savepass').disabled)return
 el('savepass').disabled=true
 try{
 if(!changing){
 say('Solicitando o link…')
 const {error}=await resetClient.auth.resetPasswordForEmail(el('owner').value.trim().toLowerCase(),{redirectTo:returnUrl})
 if(error)throw error
 el('recover').remove()
 return say('Se a conta existir, confira a caixa de entrada e o spam. Abra o e-mail mais recente e clique em Reset password neste computador.')
 }
 const password=el('newpass').value
 if(password.length<8||password!==el('again').value)return say('Digite a mesma senha nos dois campos.')
 say('Salvando a nova senha…')
 const {error}=await resetClient.auth.updateUser({password})
 if(error)throw error
 el('recover').remove()
 say('Senha atualizada. Use a nova senha no painel e no ADM.')
 await resetClient.auth.signOut({scope:'local'}).catch(()=>{})
 }catch(e){
 say(e.status===429?'Muitas solicitações. Aguarde antes de tentar de novo.':e.code==='same_password'?'Escolha uma senha diferente da anterior.':e.code==='weak_password'?'Use uma senha mais forte.':'Não foi possível concluir. Confira a conexão ou solicite um novo link.')
 }finally{if(el('savepass'))el('savepass').disabled=false}
 }
}
