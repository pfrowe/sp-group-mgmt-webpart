const updateOwner = (groupUpdated) =>
{
  const promise_loaded = (resolve) =>
  {
    const checkLoaded = () =>
    {
      let result = false;
      if ((window.SP != null) && (typeof window.SP === "object"))
      {
        resolve();
        result = true;
      }
      else
      {
        setTimeout(checkLoaded, 100);
      }
      return result;
    };
    const loadScript = () =>
    {
      const $script = document.createElement("script");
      $script.setAttribute("src", "/_layouts/15/sp.js");
      $script.setAttribute("type", "text/javascript");
      document.head.appendChild($script);  
    };
    if (checkLoaded())
    {
      resolve();
    }
    else
    {
      loadScript();
    }
  };
  const updateOwner = () =>
  {
    const promise_updateOwner = (resolve, reject) =>
    {
      const getOwner = ({ spContext, spWeb }) =>
      {
        const promise_getOwner = (resolve, reject) =>
        {
          const getOwner_done = () => (resolve(spOwner));
          let spOwner;
          if (groupUpdated.Owner.EntityData.SPGroupID)
          {
            spOwner = spWeb.get_siteGroups().getById(groupUpdated.Owner.EntityData.SPGroupID);
          }
          else
          {
            spOwner = spWeb.get_siteUsers().getById(groupUpdated.Owner.EntityData.SPUserID);
          }
          spContext.load(spOwner);
          spContext.executeQueryAsync(getOwner_done, reject);
        };
        return new Promise(promise_getOwner);
      };
      const setOwner = ({ spContext, spGroup }) => (spOwner) =>
      {
        spGroup.set_owner(spOwner);
        spGroup.update();
        spContext.load(spGroup);
        spContext.executeQueryAsync(resolve, reject);
      };
      const csom = { spContext: window.SP.ClientContext.get_current() };
      csom.spWeb = csom.spContext.get_web();
      csom.spGroup = csom.spWeb.get_siteGroups().getById(groupUpdated.Id);
      return getOwner(csom).then(setOwner(csom)).then(resolve).catch(reject);
    };
    return new Promise(promise_updateOwner);
  };
  return new Promise(promise_loaded).then(updateOwner);
};

export { updateOwner };